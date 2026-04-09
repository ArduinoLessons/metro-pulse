
"use client";

import React, { useState, useEffect } from 'react';
import { AppShell } from '@/components/metro/AppShell';
import { RoutePlanner } from '@/components/metro/RoutePlanner';
import { LiveGuidance } from '@/components/metro/LiveGuidance';
import { OfflineCard } from '@/components/metro/OfflineCard';
import { GamificationHub } from '@/components/metro/GamificationHub';
import { AdminPanel } from '@/components/metro/AdminPanel';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { realtimeCrowdGuidance, type RealtimeCrowdGuidanceOutput } from '@/ai/flows/realtime-crowd-guidance-flow';
import { offlineCongestionPrediction, type OfflineCongestionPredictionOutput } from '@/ai/flows/offline-congestion-prediction-flow';
import { optimizedAlternativeRouteSuggestion, type OptimizedAlternativeRouteSuggestionOutput } from '@/ai/flows/optimized-alternative-route-suggestion-flow';
import type { PriorityLevel, SpecialCategory } from '@/app/lib/metro-data';
import { calculateSCI, getComfortLevel } from '@/app/lib/metro-utils';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, ArrowRight, Info, Sparkles, Navigation, LogOut, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useMemoFirebase, useDoc, useAuth } from '@/firebase';
import { doc, getDocs, collection, query, where } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { FirebaseClientProvider } from '@/firebase/client-provider';

function MetroPulseApp() {
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  
  const [activeTab, setActiveTab] = useState<'map' | 'plan' | 'rewards' | 'offline' | 'admin'>('plan');
  const [loading, setLoading] = useState(false);
  const [showAdminOverride, setShowAdminOverride] = useState(false);

  // State for guidance data
  const [guidance, setGuidance] = useState<RealtimeCrowdGuidanceOutput | null>(null);
  const [alternatives, setAlternatives] = useState<OptimizedAlternativeRouteSuggestionOutput | null>(null);
  const [offlinePred, setOfflinePred] = useState<OfflineCongestionPredictionOutput | null>(null);
  const [sciScore, setSciScore] = useState<number | null>(null);

  // User input state
  const [route, setRoute] = useState<{from: string, to: string, priority: PriorityLevel, category: SpecialCategory} | null>(null);

  // User Profile from Firestore
  const userDocRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: userProfile } = useDoc(userDocRef);

  // URL hash listener for admin override
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setShowAdminOverride(true);
        setActiveTab('admin');
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handlePlanRoute = async (from: string, to: string, priority: PriorityLevel, category: SpecialCategory) => {
    setLoading(true);
    setRoute({ from, to, priority, category });

    try {
      const schedulesRef = collection(db, 'schedules');
      const q = query(schedulesRef, where("stationId", "==", from));
      const querySnapshot = await getDocs(q);
      let adminCongestion = "medium";
      if (!querySnapshot.empty) {
        adminCongestion = querySnapshot.docs[0].data().manualCongestionLevel;
      }

      // SCI Calculation applying your formula: SCI = (U_active * alpha) - (T_wait * beta) + (L_overlap * gamma)
      const mockActiveUsers = adminCongestion === 'high' ? 50 : adminCongestion === 'low' ? 5 : 20;
      const mockWaitTime = Math.floor(Math.random() * 5) + 2;
      const mockOverlap = (from === '28 May' || to === '28 May') ? 9 : 3;
      
      const score = calculateSCI(mockActiveUsers, mockWaitTime, mockOverlap);
      setSciScore(score);

      // AI Flows with category awareness
      const [guidanceResult, alternativeResult, offlineResult] = await Promise.all([
        realtimeCrowdGuidance({
          currentStation: from,
          destinationStation: to,
          currentTrainCrowding: adminCongestion === 'high' ? "Yüksək sıxlıq (AI kamera analizi)" : "Normal şərait",
          currentWagonCrowding: category !== 'none' ? `Xüsusi kateqoriya (${category}) üçün uyğun vaqonlar: 1 və 5 (qapıya yaxın)` : "Vaqon 2: Orta, Vaqon 4: Boş",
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

      setGuidance(guidanceResult);
      setAlternatives(alternativeResult);
      setOfflinePred(offlineResult);

      setActiveTab('map');
    } catch (error) {
      toast({
        title: "Bağlantı xətası",
        description: "Oflayn rejim aktiv edildi.",
        variant: "destructive"
      });
      if (offlinePred) setActiveTab('offline');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowRecommendation = () => {
    if (user && userDocRef) {
      const newPoints = (userProfile?.currentPoints || 0) + 50;
      updateDocumentNonBlocking(userDocRef, {
        currentPoints: newPoints,
        lastUpdated: new Date().toISOString()
      });
      
      toast({
        title: "Təşəkkür edirik!",
        description: "Tövsiyəyə əməl etdiyiniz üçün +50 xal qazandınız.",
      });
    }
  };

  const isAdmin = userProfile?.role === 'admin' || user?.email === 'admin@metropulse.az' || showAdminOverride;

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Yüklənir...</p>
        </div>
      </div>
    );
  }

  // Allow bypass of login for admin override to make it easy for pitch
  if (!user && !showAdminOverride) {
    return <AuthScreen />;
  }

  const comfort = sciScore !== null ? getComfortLevel(sciScore) : null;

  return (
    <AppShell activeTab={activeTab} setActiveTab={setActiveTab} points={userProfile?.currentPoints || 0}>
      <div className="pb-10">
        <div className="flex justify-between items-center mb-4">
          {isAdmin && (
            <button 
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${activeTab === 'admin' ? 'text-primary' : 'text-slate-400'}`}
            >
              <ShieldCheck className="w-3 h-3" /> Admin Panel
            </button>
          )}
          {user && (
            <button 
              onClick={() => auth.signOut()}
              className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-red-500 transition-colors ml-auto"
            >
              <LogOut className="w-3 h-3" /> Çıxış
            </button>
          )}
        </div>

        {activeTab === 'plan' && (
          <RoutePlanner onPlan={handlePlanRoute} isLoading={loading} />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminPanel />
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
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      {route.category !== 'none' ? `Status: ${route.category}` : 'Standart'}
                    </span>
                    <div className="w-1 h-1 rounded-full bg-slate-200" />
                    {comfort && (
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${comfort.color}`}>
                        {comfort.label} ({Math.round(sciScore!)}%)
                      </span>
                    )}
                  </div>
                </div>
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
                    <h3 className="font-headline font-bold text-slate-600 text-lg">Marşrut tapılmadı</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">Səfərinizi planlayaraq AI-nın sizə kömək etməsinə icazə verin.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('plan')}
                    className="bg-primary text-white px-6 py-2 rounded-xl text-xs font-bold shadow-lg shadow-primary/20 transition-transform active:scale-95"
                  >
                    Marşrut Qur
                  </button>
                </CardContent>
              </Card>
            )}

            {alternatives && alternatives.suggestions.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 px-1">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h3 className="font-headline font-bold text-slate-700">Alternativ Seçimlər</h3>
                </div>
                <div className="space-y-3">
                  {alternatives.suggestions.map((s, idx) => (
                    <Card key={idx} className="border-none shadow-md bg-white group cursor-pointer overflow-hidden">
                      <CardContent className="p-4 flex gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl h-fit">
                          {s.type === 'route' ? <MapPin className="w-5 h-5 text-slate-600" /> : <Navigation className="w-5 h-5 text-slate-600" />}
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-primary uppercase tracking-[0.2em]">
                              {s.type === 'route' ? 'Marşrut' : 'Vaxt'}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-600 px-2 py-0.5 bg-emerald-50 rounded-full">
                              {s.timeImpact}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-800 leading-snug">
                            {s.type === 'route' ? (s as any).description : `Optimal: ${(s as any).suggestedTime}`}
                          </p>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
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
          <GamificationHub points={userProfile?.currentPoints || 0} streak={userProfile?.currentStreak || 0} />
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
                  <h3 className="font-headline font-bold text-slate-600">Keşlənməyib</h3>
                  <p className="text-slate-400 text-sm max-w-[240px] mx-auto leading-relaxed">Oflayn rejim üçün öncədən marşrut qurulmalıdır.</p>
                </div>
              </div>
            )}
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
