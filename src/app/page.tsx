"use client";

import React, { useState, useEffect } from 'react';
import { AppShell } from '@/components/metro/AppShell';
import { RoutePlanner } from '@/components/metro/RoutePlanner';
import { LiveGuidance } from '@/components/metro/LiveGuidance';
import { OfflineCard } from '@/components/metro/OfflineCard';
import { GamificationHub } from '@/components/metro/GamificationHub';
import { AdminPanel } from '@/components/metro/AdminPanel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { realtimeCrowdGuidance, type RealtimeCrowdGuidanceOutput } from '@/ai/flows/realtime-crowd-guidance-flow';
import { offlineCongestionPrediction, type OfflineCongestionPredictionOutput } from '@/ai/flows/offline-congestion-prediction-flow';
import { optimizedAlternativeRouteSuggestion, type OptimizedAlternativeRouteSuggestionOutput } from '@/ai/flows/optimized-alternative-route-suggestion-flow';
import type { PriorityLevel, SpecialCategory } from '@/app/lib/metro-data';
import { calculateSCI, getComfortLevel } from '@/app/lib/metro-utils';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Info, Sparkles, Navigation, ShieldCheck, ChevronLeft, WifiOff, Cpu, RefreshCw, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { doc, getDocs, collection, query, where } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { FirebaseClientProvider } from '@/firebase/client-provider';

const DEMO_USER_ID = "hackathon_guest_user";

function MetroPulseApp() {
  const { toast } = useToast();
  const db = useFirestore();
  
  const [activeTab, setActiveTab] = useState<'map' | 'plan' | 'rewards' | 'offline' | 'admin'>('plan');
  const [loading, setLoading] = useState(false);

  const [guidance, setGuidance] = useState<RealtimeCrowdGuidanceOutput | null>(null);
  const [alternatives, setAlternatives] = useState<OptimizedAlternativeRouteSuggestionOutput | null>(null);
  const [offlinePred, setOfflinePred] = useState<OfflineCongestionPredictionOutput | null>(null);
  const [sciScore, setSciScore] = useState<number | null>(null);
  const [route, setRoute] = useState<{from: string, to: string, priority: PriorityLevel, category: SpecialCategory} | null>(null);

  const userDocRef = useMemoFirebase(() => doc(db, 'users', DEMO_USER_ID), [db]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(userDocRef);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') setActiveTab('admin');
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handlePlanRoute = async (from: string, to: string, priority: PriorityLevel, category: SpecialCategory) => {
    setLoading(true);
    setRoute({ from, to, priority, category });

    try {
      let adminCongestion = "medium";
      try {
        const schedulesRef = collection(db, 'schedules');
        const q = query(schedulesRef, where("stationId", "==", from));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          adminCongestion = querySnapshot.docs[0].data().manualCongestionLevel;
        }
      } catch (e) {}

      const mockActiveUsers = adminCongestion === 'high' ? 50 : adminCongestion === 'low' ? 5 : 20;
      const mockWaitTime = Math.floor(Math.random() * 5) + 2;
      const mockOverlap = (from === '28 May' || to === '28 May') ? 9 : 3;
      
      const score = calculateSCI(mockActiveUsers, mockWaitTime, mockOverlap);
      setSciScore(score);

      // Simulate Baku alternating trains: current is Green, next is Red
      const currentLine = "Dərnəgül"; 

      let guidanceResult: RealtimeCrowdGuidanceOutput;
      try {
        const [g, a, o] = await Promise.all([
          realtimeCrowdGuidance({
            currentStation: from,
            destinationStation: to,
            currentTrainCrowding: adminCongestion === 'high' ? "Çox sıx" : "Orta dərəcəli",
            currentWagonCrowding: "Vaqon 1: Tam dolu, Vaqon 3: Boş",
            incomingTrainLine: currentLine as any,
            priorityLevel: priority,
            timeOfDay: new Date().getHours() + ":00"
          }),
          optimizedAlternativeRouteSuggestion({
            startStation: from,
            destinationStation: to,
            currentRouteCongestion: adminCongestion,
            priorityLevel: priority
          }),
          offlineCongestionPrediction({
            startStation: from,
            destinationStation: to,
            currentTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            currentDay: "Bugün"
          })
        ]);
        guidanceResult = g;
        setAlternatives(a);
        setOfflinePred(o);
      } catch (aiError) {
        // Fallback Logic for Baku specific alternating train pitch
        const shouldWait = adminCongestion === 'high' && (priority === 'flexible' || priority === 'normal');
        guidanceResult = {
          recommendation: shouldWait ? 'Wait for the next train' : 'Board this train',
          wagonSuggestion: "Vaqon 4 (orta hissə) daha rahatdır.",
          reasoning: shouldWait 
            ? `Hazırkı ${currentLine} qatarı çox sıxdır. 2 dəqiqə sonra gələn İçərişəhər qatarı 35% daha boş olacaq.`
            : `Bu qatar sizin üçün optimaldır. Kateqoriyanıza uyğun olaraq 1-ci vaqonu tövsiyə edirik.`,
          predictedCrowdingNextTrain: "Növbəti qatar (İçərişəhər xətti): 15% doluluq.",
          sciBoost: shouldWait ? 28 : 0
        };
        setAlternatives({ suggestions: [], overallExplanation: "Alternativlər hesablandı." });
        setOfflinePred({ congestionLevel: 'medium', confidenceScore: 'High', explanation: 'Historical data used.' });
      }

      setGuidance(guidanceResult);
      setActiveTab('map');
      toast({ title: "Analiz Hazırdır", description: "Baku AI mühərriki ən rahat yolu tapdı." });
    } catch (error) {
      toast({ title: "Sistem Xətası", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleFollowRecommendation = () => {
    if (userDocRef) {
      const newPoints = (userProfile?.currentPoints || 0) + 50;
      setDocumentNonBlocking(userDocRef, {
        id: DEMO_USER_ID,
        currentPoints: newPoints,
        lastUpdated: new Date().toISOString()
      }, { merge: true });
      toast({ title: "Təşəkkür edirik!", description: "+50 XP qazandınız." });
    }
  };

  if (isProfileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
        <div className="w-24 h-24 border-4 border-primary/20 border-t-primary rounded-full animate-spin flex items-center justify-center">
          <Cpu className="w-8 h-8 text-primary animate-pulse" />
        </div>
        <p className="mt-8 text-[10px] font-black text-white/40 uppercase tracking-[0.5em] animate-pulse">Loading MetroPulse AI...</p>
      </div>
    );
  }

  const comfort = sciScore !== null ? getComfortLevel(sciScore) : null;

  return (
    <AppShell activeTab={activeTab} setActiveTab={setActiveTab} points={userProfile?.currentPoints || 0}>
      <div className="space-y-6 pb-20">
        <div className="flex justify-between items-center">
          {activeTab !== 'plan' && (
            <button onClick={() => setActiveTab('plan')} className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <ChevronLeft className="w-3.5 h-3.5" /> Geri
            </button>
          )}
          <button onClick={() => setActiveTab('admin')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin
          </button>
        </div>

        {activeTab === 'plan' && <RoutePlanner onPlan={handlePlanRoute} isLoading={loading} />}
        {activeTab === 'admin' && <AdminPanel />}
        {activeTab === 'map' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {route && (
              <Card className="border-none shadow-2xl bg-white rounded-[2rem]">
                <CardContent className="p-6 flex items-center gap-5">
                  <div className="p-4 bg-primary/10 rounded-2xl">
                    <Navigation className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-headline font-black text-slate-800">
                      <span>{route.from}</span>
                      <ArrowRight className="w-4 h-4 text-slate-300" />
                      <span>{route.to}</span>
                    </div>
                    {comfort && (
                      <span className={cn("text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md mt-1 inline-block", comfort.bg, comfort.color)}>
                        {comfort.label} ({Math.round(sciScore!)}%)
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {guidance ? <LiveGuidance guidance={guidance} onFollow={handleFollowRecommendation} /> : null}

            {alternatives && alternatives.suggestions.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-headline font-black text-xl text-slate-900 tracking-tight italic uppercase px-1">Alternativlər</h3>
                {alternatives.suggestions.map((s, idx) => (
                  <Card key={idx} className="border-none shadow-xl bg-white rounded-[2rem] overflow-hidden">
                    <CardContent className="p-6 flex gap-4">
                      <div className="bg-slate-50 p-3 rounded-2xl">
                        {s.type === 'route' ? <MapPin className="w-5 h-5 text-primary" /> : <RefreshCw className="w-5 h-5 text-primary" />}
                      </div>
                      <div className="flex-1">
                        <span className="text-[9px] font-black text-primary uppercase tracking-widest">{s.type === 'route' ? 'Marşrut' : 'Zaman'}</span>
                        <p className="text-sm font-bold text-slate-800">{s.type === 'route' ? (s as any).description : `Tövsiyə: ${(s as any).suggestedTime}`}</p>
                        <p className="text-[10px] text-slate-400 font-medium italic mt-1">{s.congestionImpact}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'rewards' && <GamificationHub points={userProfile?.currentPoints || 0} streak={userProfile?.currentStreak || 0} />}
        {activeTab === 'offline' && offlinePred && <OfflineCard prediction={offlinePred} />}
        {activeTab === 'offline' && !offlinePred && (
          <div className="text-center py-24 space-y-8">
            <div className="w-24 h-24 bg-slate-900 rounded-[2.5rem] flex items-center justify-center mx-auto animate-float">
              <WifiOff className="w-10 h-10 text-white" />
            </div>
            <h3 className="font-headline font-black text-slate-900 text-2xl tracking-tight uppercase italic">Offline.Cache</h3>
            <Button onClick={() => setActiveTab('plan')} className="bg-slate-900 text-white px-8 py-6 rounded-2xl font-black uppercase">Planla</Button>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function MetroPulseHome() {
  return (
    <FirebaseClientProvider>
      <MetroPulseApp />
    </FirebaseClientProvider>
  );
}
